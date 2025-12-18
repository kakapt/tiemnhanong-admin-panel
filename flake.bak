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

    apps = eachSystem (system: let
      pkgs = nixpkgs.legacyPackages.${system};
      myPackage = self.packages.${system}.default;
    in {
      default = {
        type = "app";
        program = let
          # Caddy Configuration:
          # 1. Serve files from the package output
          # 2. Proxy any request starting with /api to localhost:3000
          caddyConfig = pkgs.writeText "Caddyfile" ''
            :8080 {
              # 1. Define what should go to the Backend
              # Match generic API calls AND your public uploads folder
              @backend {
                path /api/v1/*
                path /public/uploads/*
              }

              # 2. Proxy those matched paths to your Node.js server
              reverse_proxy @backend localhost:3000

              # 3. Serve the Static Frontend (Nix built) for everything else
              root * ${myPackage}

              # SPA Fallback:
              # If the file doesn't exist (e.g. /login, /dashboard), serve index.html
              # This allows Vue Router to take over.
              try_files {path} /index.html

              file_server
            }
          '';

          script = pkgs.writeShellScriptBin "serve-app" ''
            echo "----------------------------------------"
            echo "🚀 Serving App with Caddy"
            echo "👉 Frontend: http://localhost:8080"
            echo "👉 API Proxy: http://localhost:8080/api -> localhost:3000"
            echo "----------------------------------------"

            # Run caddy using the config defined above
            ${pkgs.caddy}/bin/caddy run --adapter caddyfile --config ${caddyConfig}
          '';
        in "${script}/bin/serve-app";
      };
    });
  };
}
