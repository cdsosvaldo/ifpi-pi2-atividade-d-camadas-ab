# Atividade D — Implantação de Camadas nos Projetos das Atividades A e B

Aplicação completa do roteiro da **Atividade C** (Arquitetura em Camadas `Route → Controller → Service`, `HttpError` + `errorHandler`, Validação com **Zod** e Upload seguro com **Multer**) sobre **ambos** os projetos desenvolvidos anteriormente:

1. **`mini-prontuario-camadas/`** *(Projeto da Atividade A refatorado)*:
   - Mantém todos os recursos da Atividade A (busca, filtro de ativos, tela de detalhe com `.encounter-item` em BEM, contagem derivada de atendimentos e ordenação SQL).
   - Adiciona camadas completas (`routes`, `controllers`, `services`), `HttpError` + `errorHandler` central, validação Zod em `POST /api/patients` e `POST /api/patients/:id/encounters`, endpoint `POST /api/patients/:id/photo` (Multer UUID + JPEG/PNG + magic bytes + limite 2MB) e preview local (`URL.createObjectURL`) + `renderApiError` no frontend.
2. **`painel-medicacao-camadas/`** *(Projeto da Atividade B refatorado)*:
   - Mantém todas as 4 rotas C-R-R-D + filtro `?patientName=` de `MedicationOrder`.
   - Refatorado em camadas (`medications.routes.ts` → `medications.controller.ts` → `medications.service.ts`), `HttpError` + `errorHandler` central, validação Zod (`createMedicationSchema`) e frontend consumindo `{ error: { message, statusCode, details } }`.

## Como executar cada projeto

```bash
# Projeto A em camadas
cd mini-prontuario-camadas
npm run db:reset && npm run check && npm run dev

# Projeto B em camadas
cd painel-medicacao-camadas
npm run db:reset && npm run check && npm run dev
```
