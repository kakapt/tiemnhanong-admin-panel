{
  description = "Admin panel frontend flake (Dream2nix, Option 2)";

  inputs = {
    dream2nix.url = "github:nix-community/dream2nix";
    nixpkgs.follows = "dream2nix/nixpkgs";
  };

  outputs = { self, dream2nix, nixpkgs, ... }:

    let
      # Systems we want to support
      eachSystem = nixpkgs.lib.genAttrs [
        "x86_64-linux"
        "x86_64-darwin"
        "aarch64-linux"
        "aarch64-darwin"
      ];
    in
    {
      packages = eachSystem (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
          # Return a function that accepts backendUrl
          backendUrl: let
            rawPackage = dream2nix.lib.evalModules {
              packageSets.nixpkgs = pkgs;
              modules = [
                ./default.nix
                { inherit backendUrl; }  # <-- Pass backendUrl to default.nix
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
              # Build the static frontend
              default = pkgs.runCommand "${pkgName}-static" {} ''
                mkdir -p $out
                cp -r ${rawPackage}/lib/node_modules/${pkgName}/dist/* $out/
              '';

              # Optional debug derivation
              debug = rawPackage;
            }
      );
    };
}
