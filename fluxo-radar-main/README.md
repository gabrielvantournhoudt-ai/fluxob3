# 📊 Dashboard B3 + WINFUT - Análise Quantitativa

Dashboard profissional para análise quantitativa e macro de dados da B3 (Participação dos Investidores) e WINFUT (Mini Índice).

## 🎯 Funcionalidades

### ✅ Implementado
- ✅ Upload em batch de múltiplos arquivos CSV (B3 + WINFUT)
- ✅ Parser inteligente para dados B3 (ISO-8859-1, extração de data real da linha 2)
- ✅ Parser para dados WINFUT (preços em pontos, volume em milhões)
- ✅ Filtro automático da categoria "Outros" (não relevante)
- ✅ Análise de fluxo líquido por tipo de investidor
- ✅ Gráfico de dominância de mercado
- ✅ Detecção automática de mudanças de direção de fluxo
- ✅ Visualização de correlação com WINFUT
- ✅ Exportação de análises em JSON
- ✅ Dashboard responsivo com design profissional

### 🔄 Próximas Implementações
- [ ] Integração com yfinance para proxy EWZ (D+2 projeção)
- [ ] Modelo GARCH para previsão de volatilidade
- [ ] Machine Learning (LSTM, GRU, XGBoost, Random Forest)
- [ ] Análise de quebras estruturais
- [ ] Regressão logística para detecção de padrões
- [ ] Ajuste de hiperparâmetros e otimização de modelos

## 📁 Formato dos Arquivos

### Arquivos B3
```
Formato: ParticipaçãodosInvestidores-DD-MM-YYYY.csv
Encoding: ISO-8859-1
Estrutura: Data real extraída da linha 2 (não do nome do arquivo)
```

### Arquivos WINFUT
```
Formato: WINZ25_F_0_15min.csv
Estrutura: Dados de 15 em 15 minutos
Preços: Mantidos em pontos (NÃO divididos por 1000)
Volume: Convertido para milhões
```

## 🚀 Como Usar

1. **Upload de Dados**:
   - Arraste e solte ou selecione múltiplos arquivos CSV B3
   - Arraste e solte ou selecione múltiplos arquivos CSV WINFUT
   - O sistema processa automaticamente todos os arquivos

2. **Visualização**:
   - Gráfico de fluxo líquido por investidor ao longo do tempo
   - Gráfico de dominância de mercado (participação %)
   - Tabela de mudanças de direção de fluxo
   - Gráfico WINFUT com preço e volume

3. **Exportação**:
   - Clique em "Exportar Análise" para baixar JSON com todos os dados e análises

## ⚠️ Detalhes Críticos

### Dados B3
- Data real está na linha 2, NÃO no nome do arquivo
- Dados são acumulados mensais (resetam no início do mês)
- Categoria "Outros" é automaticamente filtrada
- Formato: ponto para milhares, vírgula para decimal

### Dados WINFUT
- Preços mantidos em pontos (ex: 158355 pontos)
- Volume convertido para milhões automaticamente
- Dados agregados por dia para visualização diária

## 🛠️ Tecnologias

- **Frontend**: React + TypeScript
- **Gráficos**: Recharts
- **Design**: TailwindCSS + shadcn/ui
- **Parser CSV**: PapaParse
- **Datas**: date-fns

## 📊 Análises Disponíveis

1. **Fluxo Líquido**: Compras - Vendas por tipo de investidor
2. **Dominância**: Participação percentual de cada investidor
3. **Mudanças de Direção**: Detecção automática de reversões de fluxo
4. **Correlação**: Análise visual de correlação B3 x WINFUT
5. **Volume**: Análise de volume do mini índice

## 🎨 Design

Dashboard profissional inspirado em Bloomberg Terminal:
- Tema escuro com alta legibilidade
- Verde para compras/alta, Vermelho para vendas/baixa
- Gráficos interativos com tooltips detalhados
- Layout responsivo para desktop e mobile

## 📈 Próximas Melhorias

Para adicionar ML e análises avançadas, será necessário integrar com **Lovable Cloud** para:
- APIs de machine learning
- Processamento em background
- Integração com yfinance
- Modelos GARCH e LSTM
- Storage de modelos treinados

## 🔗 Links Úteis

- [Documentação B3](https://www.b3.com.br)
- [Projeto no Lovable](https://lovable.dev/projects/c8bd0931-4974-4806-957d-b404d6ee01d5)
