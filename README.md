# Sena Financeiro

Aplicativo PWA de gerenciamento de contas pessoais.

## Acesso

Abra o app publicado em: https://eotemp.github.io/Sena_Finance/

Ele pode ser instalado no celular ou no PC pelo navegador, sem precisar abrir o VS Code.

## Recursos

- Resumo de contas pagas e em aberto.
- Busca e filtro por status.
- Cadastro, edição, exclusão e marcação de contas como pagas.
- Modo claro e escuro.
- Tema dourado e animações.
- Persistência local no dispositivo usando `localStorage`.
- Ícone PWA de ovelha cartunizada com olhos em formato de cifrão.
- Atualização automática do PWA ao publicar novas versões.

## Observação sobre os dados

As contas são salvas no navegador do dispositivo atual. Para sincronizar os mesmos dados entre celular e PC, será necessário adicionar login e um banco de dados online.

## Atualizações

Quando houver uma nova versão publicada, o service worker verifica os arquivos online ao abrir o app, atualiza o cache e recarrega a interface. O usuário não precisa desinstalar o aplicativo.
