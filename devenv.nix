{
  pkgs,
  lib,
  config,
  inputs,
  ...
}:

{
  languages.javascript.enable = true;
  languages.javascript.lsp.enable = true;
  languages.javascript.nodejs.enable = true;
  languages.javascript.pnpm.enable = true;

  # processes = {
  #   api = {
  #     exec = "secretspec run --profile development --scope api -- pnpm run start";
  #     after = [ "devenv:processes:postgres" ];
  #   };
  # };

  # scripts = {
  #   migrate.exec = ''
  #     secretspec run --profile development --scope migrator -- node-pg-migrate "$@"
  #   '';
  #
  # };
}
