{
  description = "Dream2nix example flake";

  inputs = {
    dream2nix.url = "github:nix-community/dream2nix";
    nixpkgs.follows = "dream2nix/nixpkgs";
  };

  outputs = {
    self,
    dream2nix,
    nixpkgs,
    ...
  }: let
    eachSystem = nixpkgs.lib.genAttrs [
      "aarch64-darwin"
      "aarch64-linux"
      "x86_64-darwin"
      "x86_64-linux"
    ];
  in 
  {
    packages = eachSystem (system: let
        pkgs = nixpkgs.legacyPackages.${system};

        rawPackage = dream2nix.lib.evalModules {
            packageSets.nixpkgs = pkgs;
            modules = [
            ./default.nix
            { inherit backendUrl; }
            {
                paths.projectRoot = ./.;
                paths.projectRootFile = "flake.nix";
                paths.package = ./.;
            }
            ];
        };

        # Helper to get the package name defined in default.nix/package.json
        pkgName = rawPackage.config.name;
    in
    {
        default = pkgs.runCommand "${pkgName}-static" {} ''
            mkdir -p $out

            # We access the 'dist' folder inside the raw build.
            # The path usually looks like: result/lib/node_modules/<package-name>/dist
            cp -r ${rawPackage}/lib/node_modules/${pkgName}/dist/* $out/
        '';
        debug = rawPackage;
    });
  };
}
