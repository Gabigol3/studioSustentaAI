# SustentaAI

O **SustentaAI** é uma aplicação web construída com **Next.js 15 (App Router)**, **React 18**, **TypeScript**, **Tailwind CSS + Radix UI**, **Firebase (Auth/Firestore)** e **Genkit (`@genkit-ai/google-genai`)** para analisar e calcular o impacto socioambiental de produtos com base na metodologia de **Análise de Ciclo de Vida (ACV / ISO 14040)**.

---

## 1. Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Framework & UI** | Next.js `15.5.7` (App Router + Turbopack), React `18.3.1`, TypeScript `5.3.3` |
| **Estilização & Componentes** | Tailwind CSS, `tailwindcss-animate`, Radix UI / shadcn (`src/components/ui/`), `lucide-react` |
| **IA & Cálculo ACV** | `genkit` (`1.20.0`), `@genkit-ai/google-genai`, modelo `googleai/gemini-3.5-flash-lite` + motor determinístico em `src/ai/lca/` |
| **Banco de Dados & Auth** | Firebase SDK `11.9.1` (Firestore + Auth) |
| **Mapas & Gráficos** | `leaflet` / `react-leaflet`, `recharts` |
| **Validação & Formulários** | `zod`, `react-hook-form`, `@hookform/resolvers` |

---

## 2. Estrutura de Diretórios

```text
studioSustentaAI/
├── docs/                          # Documentação auxiliar (backend.json, blueprint.md)
├── patches/                       # Patches aplicados no node_modules via patch-package
│   └── buffer-equal-constant-time+1.0.1.patch
├── public/                        # Arquivos estáticos (manifest.json, fotos em team/)
├── src/
│   ├── ai/                        # Configuração, motor ACV e fluxos do Genkit
│   │   ├── genkit.ts              # Instância principal `ai` com plugin googleAI()
│   │   ├── dev.ts                 # Ponto de entrada para o Genkit Dev UI (genkit:dev)
│   │   ├── lca/                   # Motor determinístico de Análise de Ciclo de Vida
│   │   │   ├── factors.ts         # Fatores científicos por kg de material, transporte, matriz e fim de vida
│   │   │   ├── schema.ts          # Schemas Zod do Inventário (ICV) e saída final + instruções do prompt
│   │   │   └── calculator.ts      # Cálculo determinístico das pegadas, escores e memória de cálculo
│   │   └── flows/                 # Server Actions ('use server') de análise com IA
│   │       ├── analyze-product-image-for-sustainability.ts
│   │       ├── analyze-product-text-for-sustainability.ts
│   │       └── summarize-environmental-impact.ts
│   ├── app/                       # Rotas do Next.js App Router
│   │   ├── layout.tsx             # Layout raiz (Fontes, Header, Footer, FirebaseClientProvider, Toaster)
│   │   ├── page.tsx               # Página inicial (/) -> renderiza AnalysisView
│   │   ├── products/page.tsx      # Catálogo de produtos sustentáveis recomendados
│   │   ├── map/page.tsx           # Mapa interativo (Leaflet) + busca de pontos de reciclagem
│   │   ├── ods/page.tsx           # Lista dos 17 ODS da ONU
│   │   └── about/page.tsx         # Página sobre a equipe
│   ├── components/
│   │   ├── analysis/              # Fluxo de análise (formulário, upload, loading, resultado, gauge)
│   │   ├── layout/                # Header, Footer, Logo e navegação mobile
│   │   ├── ui/                    # Componentes base reutilizáveis (Button, Card, Tabs, etc.)
│   │   ├── FirebaseErrorListener.tsx
│   │   ├── map-view.tsx
│   │   ├── ods-card.tsx
│   │   └── team-member-card.tsx
│   ├── firebase/                  # Inicialização, providers e hooks do Firebase
│   │   ├── config.ts              # Credenciais do projeto Firebase (`studiosustentaai`)
│   │   ├── index.ts               # `initializeFirebase()` e exports dos hooks/helpers
│   │   ├── provider.tsx           # Contexto React para App, Auth e Firestore
│   │   ├── client-provider.tsx    # Wrapper `'use client'` usado no RootLayout
│   │   └── firestore/             # Hooks `useCollection` e `useDoc`
│   ├── hooks/                     # Hooks utilitários (`use-mobile`, `use-toast`)
│   └── lib/                       # Constantes (`ODS_DATA`, `TEAM_MEMBERS`, `RECOMMENDED_PRODUCTS`), `utils.ts`
├── .env.local                     # Chave da API do Gemini (`GEMINI_API_KEY`) — ignorada no Git
├── apphosting.yaml                # Configuração para Firebase App Hosting
├── firestore.rules                # Regras de segurança do Firestore
├── next.config.ts                 # Configuração do Next.js
├── package.json                   # Dependências e scripts npm
├── START.bat / START.sh           # Scripts auxiliares de instalação e inicialização
└── tsconfig.json                  # Configuração TypeScript (`@/*` -> `./src/*`)
```

---

## 3. Como a Aplicação Funciona

### 3.1. Shell e Rotas (`src/app/`)

O [layout.tsx](src/app/layout.tsx) envolve toda a aplicação com o `FirebaseClientProvider` e renderiza a estrutura padrão (`Header`, `<main>`, `Footer` e `Toaster`):

- **`/` ([page.tsx](src/app/page.tsx))**: Renderiza o componente cliente `AnalysisView`, onde o usuário realiza análises de sustentabilidade por texto ou imagem.
- **`/products` ([products/page.tsx](src/app/products/page.tsx))**: Exibe alternativas sustentáveis a partir da constante `RECOMMENDED_PRODUCTS` em [constants.ts](src/lib/constants.ts).
- **`/map` ([map/page.tsx](src/app/map/page.tsx))**: Carrega o `MapView` dinamicamente com `ssr: false` (para evitar erro de SSR do Leaflet) e oferece um atalho para buscar pontos de reciclagem no Google Maps.
- **`/ods` ([ods/page.tsx](src/app/ods/page.tsx))**: Apresenta os 17 Objetivos de Desenvolvimento Sustentável usando `ODS_DATA`.
- **`/about` ([about/page.tsx](src/app/about/page.tsx))**: Apresenta os integrantes da equipe usando `TEAM_MEMBERS` e fotos de `public/team/`.

---

### 3.2. Fluxo de Análise e Cálculo ACV Preciso

A lógica principal acontece em [analysis-view.tsx](src/components/analysis/analysis-view.tsx) (`'use client'`), alternando entre os estados `'form'` → `'loading'` → `'results'` (ou `'error'`).

```mermaid
flowchart TD
    A["Usuário envia formulário em AnalysisView"] --> B{"Aba selecionada"}
    B -->|"Imagem"| C["resizeImage() no navegador (max 1280x720 JPEG)"]
    C --> D["Server Action: analyzeProductImage()"]
    B -->|"Texto"| E["Consulta coleção 'products' no Firestore (name == productName)"]
    E -->|"Encontrado no cache"| F["Reutiliza dados e imageUrl do Firestore"]
    E -->|"Não encontrado"| G["Server Action: analyzeProductText()"]
    D --> H["Gemini extrai o Inventário (ICV): massa, materiais, transporte e uso"]
    G --> H
    H --> I["calculateLcaFromInventory() calcula pegadas e escores com fatores reais"]
    F --> J{"isProduct === true?"}
    I --> J
    J -->|"Não"| K["Exibe erro: Produto não reconhecido"]
    J -->|"Sim"| L["Server Action: summarizeEnvironmentalImpact()"]
    L --> M["Exibe ResultsView com métricas, escores e memória de cálculo"]
```

#### Como os números são calculados (`src/ai/lca/`)
Em vez de pedir ao modelo de linguagem para "chutar" números finais arbitrários, a responsabilidade é dividida em duas etapas:

1. **Extração de Inventário (IA — temperatura `0.1`)**:
   - Os fluxos [analyze-product-image-for-sustainability.ts](src/ai/flows/analyze-product-image-for-sustainability.ts) e [analyze-product-text-for-sustainability.ts](src/ai/flows/analyze-product-text-for-sustainability.ts) instruem o Gemini a identificar o produto, sua massa unitária real em kg (`totalMassKg`), a composição por material/ingrediente (`materials`), o processo de manufatura, a matriz elétrica (`brazil` ou `global`), os trechos de transporte (`transportLegs`), o consumo na fase de uso (`usePhase`) e o cenário de fim de vida (`endOfLife`).
2. **Calculadora Determinística ([calculator.ts](src/ai/lca/calculator.ts) + [factors.ts](src/ai/lca/factors.ts))**:
   - **Matérias-primas**: multiplica a massa real de cada componente pelos fatores médios publicados por kg (IPCC / Ecoinvent / DEFRA / Water Footprint Network / Poore & Nemecek) para `kg CO₂eq`, `litros`, `kWh` e `m²`.
   - **Manufatura**: soma a energia e água adicionais do processo industrial e aplica o fator da matriz elétrica (`0,09 kg CO₂eq/kWh` no Brasil ou `0,475 kg CO₂eq/kWh` média global).
   - **Transporte**: calcula `massa (kg) × distância (km) × fator do modal` (`road_truck`, `sea_ship`, `rail`, `air_freight`).
   - **Fase de Uso e Fim de Vida**: soma o consumo elétrico/hídrico da vida útil e aplica créditos ou emissões de descarte/reciclagem.
   - **Pegada Ecológica (`gha`)**: converte carbono (`0,00037 gha/kg CO₂eq`) e uso da terra (`0,00018 gha/m²`).
   - **Escores**: calcula `environmentScore` de forma determinística a partir das pegadas reais, aplica a média ponderada oficial `totalScore = 0,4 × Ambiente + 0,3 × Sociedade + 0,3 × Economia`, e inclui a memória de cálculo completa na **Análise Detalhada**.

---

## 4. Firebase e Persistência

- A configuração está em [config.ts](src/firebase/config.ts) e a inicialização em [index.ts](src/firebase/index.ts).
- O `FirebaseClientProvider` inicializa `firebaseApp`, `auth` e `firestore` apenas no cliente e os disponibiliza via Context API ([provider.tsx](src/firebase/provider.tsx)).
- Na análise por texto, o app consulta primeiro a coleção `products` do Firestore antes de acionar os fluxos do Genkit.

---

## 5. Como Executar

### Pré-requisitos
- Node.js LTS (v20.x ou v22.x/v24.x recomendado)
- Arquivo `.env.local` na raiz com a chave da API do Gemini:
  ```env
  GEMINI_API_KEY=sua_chave_aqui
  ```

### Comandos
```powershell
# Instalar dependências (aplica automaticamente os patches via postinstall)
npm install --legacy-peer-deps

# Iniciar servidor de desenvolvimento (http://localhost:3000)
npm run dev

# Iniciar interface de desenvolvimento dos fluxos Genkit (opcional)
npm run genkit:dev

# Verificar tipos TypeScript
npm run typecheck
```
