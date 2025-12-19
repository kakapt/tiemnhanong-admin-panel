{
  description = "Dream2nix example flake";

  inputs = {
    dream2nix.url = "github:nix-community/dream2nix";
    nixpkgs.follows = "dream2nix/nixpkgs";
  };

  outputs = { self, dream2nix, nixpkgs, ... }:
    let
      eachSystem = nixpkgs.lib.genAttrs [
        "aarch64-darwin"
        "aarch64-linux"
        "x86_64-darwin"
        "x86_64-linux"
      ];
    in
    {
      # Instead of a fixed package, export a function that accepts backendUrl
      packages = eachSystem (system: let
          pkgs = nixpkgs.legacyPackages.${system};
      in
      # The value for this system is now a function
      backendUrl: let
          rawPackage = dream2nix.lib.evalModules {
              packageSets.nixpkgs = pkgs;
              modules = [
                ./default.nix
                { inherit backendUrl; }   # now backendUrl comes from the function argument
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
    });
}
