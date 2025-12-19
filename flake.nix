{
  description = "Tiem Nha Nong admin panel flake";

  inputs = {
    dream2nix.url = "github:nix-community/dream2nix";
    nixpkgs.follows = "dream2nix/nixpkgs";
  };

  outputs = { self, dream2nix, nixpkgs, ... }:
    let
      eachSystem = nixpkgs.lib.genAttrs [
        "x86_64-linux"
        "x86_64-darwin"
        "aarch64-linux"
        "aarch64-darwin"
      ];
    in
    {
      packages = eachSystem (system: let
          pkgs = nixpkgs.legacyPackages.${system};

          rawPackage = dream2nix.lib.evalModules {
              packageSets.nixpkgs = pkgs;
              modules = [
                ./default.nix
                {
                  paths.projectRoot = ./.;
                  paths.projectRootFile = "flake.nix";
                  paths.package = ./.;
                }
              ];
          };

          pkgName = rawPackage.config.name;
      in
      {
          default = pkgs.runCommand "${pkgName}-static" {} ''
              mkdir -p $out
              cp -r ${rawPackage}/lib/node_modules/${pkgName}/dist/* $out/
          '';

          debug = rawPackage;
      });
    };
}
