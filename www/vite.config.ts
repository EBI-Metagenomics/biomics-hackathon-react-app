import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), wasm(), topLevelAwait()],
    server: {
        fs: {
            // Allow serving files from one level up to the project root
            // or specifically add the path to your wasm package
            allow: [
                '.', // search in the project root
                '/Users/mahfouz/Code/Rust/mgnify-wasm-preprocess/pkg'
            ]
        }
    }
})
