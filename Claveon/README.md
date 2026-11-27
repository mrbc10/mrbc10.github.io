# Claveon — versão revisada

## Requisitos
- Node.js 18 ou superior
- MySQL 8 (ou versão compatível com InnoDB)
- Navegador moderno

## 1. Banco de dados
1. Faça backup do banco atual antes de qualquer alteração.
2. Para uma instalação nova, abra o MySQL Workbench/phpMyAdmin e execute `database/schema.sql`.
3. Se você já possui dados, **não apague nem recrie suas tabelas**. Confira se existem as tabelas e colunas usadas pelo projeto (`usuarios`, `instrumentos`, `obras`, `favoritos`, `contatos`). O endpoint `/api/status-db` verifica se as tabelas existem; ele não faz migração automática de tabelas antigas.
4. A tabela `usuarios` deve ter `id_usuario`, `nome`, `email`, `telefone` e uma coluna de senha chamada `senha_hash` ou `senha`. As senhas armazenadas precisam estar em hash bcrypt para login.
5. `instrumentos` deve conter `id_instrumento`, `id_usuario`, `nome`, `descricao`, `imagem`, `data_cadastro`.
6. `obras` deve conter `id_obra`, `id_usuario`, `titulo`, `descricao`, `imagem`, `data_cadastro`.
7. `favoritos` deve conter `id_usuario`, `id_instrumento`, `data_favorito`. Recomenda-se chave única composta (`id_usuario`, `id_instrumento`).
8. `contatos` deve conter `id_contato`, `nome`, `email`, `assunto`, `mensagem`, `data_envio`.

## 2. Configuração
1. Copie `.env.example` para `.env`.
2. Preencha os dados do MySQL e crie um `SESSION_SECRET` longo e aleatório (pelo menos 32 caracteres).
3. Nunca publique o arquivo `.env` no GitHub. O `.gitignore` já o ignora. A senha que estava no `.env` enviado no ZIP foi removida desta cópia; se ela for real, troque-a no MySQL.

## 3. Instalação e execução
No terminal, dentro da pasta do projeto:
```bash
npm install
npm start
```
Acesse `http://localhost:3000`. Não abra os arquivos HTML diretamente pelo `file://`; use o servidor.

## Funcionalidades incluídas
- Cadastro com validação e senha bcrypt.
- Login real com sessão no servidor e logout.
- Consulta e atualização dos próprios dados da conta.
- Exclusão da própria conta mediante confirmação de senha; apaga instrumentos, obras e favoritos associados.
- Cadastro, listagem, edição e exclusão de instrumentos.
- Cadastro, listagem, edição e exclusão de obras.
- Favoritos por sessão, sem informar e-mail.
- Formulário de contato.
- Verificação de autenticação e propriedade no backend para cada edição/exclusão.

## Regras de propriedade
Os botões Editar/Excluir só aparecem para o dono do conteúdo. Isso é apenas conveniência visual: as rotas `PATCH` e `DELETE` também verificam o `id_usuario` no servidor. Alterar manualmente a requisição não permite editar ou excluir conteúdo de outra pessoa.

## Observações importantes antes de produção
- Use HTTPS e defina `NODE_ENV=production` e um `SESSION_SECRET` forte.
- Configure backups automáticos do MySQL, política de privacidade e termos de uso.
- Configure limites de requisições (rate limiting), proteção CSRF adequada à arquitetura e monitoramento antes de expor publicamente.
- As imagens são armazenadas como URLs/caminhos informados pelo usuário; o projeto não faz upload de arquivos.
- A senha bcrypt de contas antigas só autentica se já estiver armazenada em bcrypt. Se o banco antigo guardava senhas em texto puro, faça uma migração segura antes de permitir login.
- A estrutura de banco não foi incluída no ZIP original. O `schema.sql` incluído documenta a estrutura para instalação nova; em banco já existente, faça backup e compare as colunas antes de aplicar mudanças.

## Testes feitos nesta entrega
- Verificação sintática de todos os arquivos JavaScript com `node --check`.
- Conferência dos formulários e caminhos de scripts.
- Conferência estática de que as rotas de edição e exclusão de instrumentos/obras filtram pelo usuário da sessão.
- Conferência estática de que favoritos não recebem e-mail e são filtrados pela sessão.

Não foi possível executar testes de integração reais contra o seu MySQL, pois o ZIP não inclui dump/estrutura/dados do banco nem credenciais utilizáveis para conexão neste ambiente. Faça a validação local usando `/api/status-db` e os casos de teste descritos abaixo.
