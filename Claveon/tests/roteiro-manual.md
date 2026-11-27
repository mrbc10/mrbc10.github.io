# Roteiro de testes manuais antes da publicação

Use duas contas distintas (Conta A e Conta B), com senhas diferentes. Faça os testes primeiro em banco de homologação ou com backup.

1. Cadastro: criar conta válida; tentar e-mail duplicado; senha menor que 8; e-mail inválido.
2. Login: senha correta; senha errada; verificar que `/api/sessao` muda para `autenticado: true`.
3. Logout: sair e verificar que `/api/sessao` retorna `autenticado: false`.
4. Instrumentos: sem login, tentar cadastrar (deve retornar HTTP 401); logado como A, cadastrar; editar e excluir o próprio instrumento.
5. Propriedade de instrumentos: logado como B, tentar PATCH e DELETE diretamente no ID do instrumento de A. Ambos devem retornar HTTP 403 e o registro deve continuar intacto.
6. Obras: repetir criação, edição e exclusão com A; tentar alterar/excluir diretamente a obra de A com B (HTTP 403).
7. Favoritos: A adiciona instrumento, consulta favoritos e remove; B não deve ver os favoritos de A; sem login, GET/POST/DELETE favoritos deve retornar HTTP 401.
8. Conta: A atualiza nome/e-mail/telefone; troca senha com senha atual correta; tenta troca com senha atual errada (deve falhar); exclui a própria conta com senha correta. Senha errada não pode excluir.
9. Exclusão em cascata lógica: após apagar a conta A, conferir que os instrumentos, obras e favoritos de A não aparecem mais e que a sessão foi encerrada.
10. Persistência: reiniciar Node e verificar se a sessão continua válida até expirar (sessões ficam no MySQL).
11. Contato: enviar formulário válido e verificar registro no banco.
12. Segurança de propriedade: não confiar apenas no desaparecimento do botão; repetir chamadas HTTP manualmente com IDs de conteúdo de outra conta.

Resultados esperados: 401 para não autenticado, 403 para conteúdo de outra pessoa, 404 para ID inexistente, 400 para dados inválidos e 201/200 para operações válidas.
