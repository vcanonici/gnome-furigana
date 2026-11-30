# Changelog

## 0.3.0 — Ubuntu 26.04 e GNOME 50

- Extensão e instalação compatíveis com GNOME 46 e 50.
- O instalador só usa o painel de Definições compilado para a versão
  exata de `gnome-control-center` instalada.
- Aceitação headless no GNOME 50 valida leituras, tradução no hover e
  remoção das anotações ao desativar a extensão.

## 0.2.1 — painel das Configurações e instalação a partir do código

- **Configurações não travam mais no painel Furigana**: chaves ausentes no schema escondem a
  linha em vez de abortar (fork e extensão de versões diferentes).
- **Instalação `--source` sem fork**: o fork e o atalho de uma instalação anterior (que forçava
  `LANG=en_US`) são removidos e o atalho do usuário restaurado; `--settings-follow-session` vale
  para ele. Com o pacote do release o fork é sempre atualizado.
- **Gate de CPU** nos testes de aceitação: Shell ocioso com a extensão ≤ 5% de um núcleo.
- Build do cargo usa o rustup (`rust-toolchain.toml`) mesmo fora do PATH.
- Release publicado como versão normal; execução manual do workflow gera só o artefato.

## 0.2.0 — furigana em todo o sistema

- **Apps GTK/gettext** (Configurações, Arquivos, GTK, libadwaita…): catálogos `ja@furigana`
  gerados do sistema (`gnome-furigana build-catalogs`), só com as mensagens anotadas; markup,
  placeholders e mnemônicos preservados; regenerados após cada `apt` (gancho instalado com sudo).
- **GNOME Shell inteiro**: barra, menus, Overview, busca, notificações e diálogos; regra nova:
  furigana acima quando há espaço, senão `漢字(かんじ)` — nunca omitido.
- **Leituras melhores**: UniDic (NINJAL) no lugar do IPADIC (行 ぎょう, 正しく ただしく, 値 あたい…);
  leituras revisadas do glossário têm prioridade; datas e contadores (11月 じゅういちがつ, 24日 にじゅうよっか).
- **Instalação autocontida**: JMdict versionado no repo e índice pronto no release.
- **Desempenho**: o Shell ocioso ficava em ~50–100% de um núcleo (um later `BEFORE_REDRAW`
  persistente forçava um frame atrás do outro). Agora a sincronização roda no `before-update` do
  stage, escreve só o que mudou e a varredura de rótulos é fatiada: ~0% ocioso.
- Cartão de tradução de datas: `25日` → "dia 25", `11月` → "novembro".
- Instalador: `LANGUAGE=ja@furigana` via `~/.pam_environment`, `--settings-follow-session`,
  `--no-system`; remove a extensão de `disabled-extensions`; backups com restauração exata.

## 0.1.0 — experimental

- Extensão GNOME Shell 46 (TypeScript): furigana acima do kanji nas configurações rápidas e na
  barra superior, com política de ajuste (escala mínima → `漢字(かんじ)` → omitir).
- Tradução pt-BR após 2 s parado sobre a mesma palavra; cartão com leitura, sentidos e origem.
- Toggle "ふりがな" nas configurações rápidas.
- Serviço linguístico em Rust (Lindera + IPADIC embutido), D-Bus `io.github.vcanonici.Furigana1`,
  glossário pt-BR curado a partir do vocabulário real do Shell 46, JMdict (inglês) como fallback.
- Painel "Furigana" nas Configurações (build do gnome-control-center 46.7 do Ubuntu, por usuário).
- `install.sh` / `uninstall.sh` por usuário, com manifesto e restauração do idioma.
