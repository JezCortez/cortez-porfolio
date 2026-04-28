# Requirements

Install these dependencies in your target React project:

- react
- react-dom
- three
- @react-three/fiber
- @react-three/drei

Example install command:

npm install three @react-three/fiber @react-three/drei

## Asset requirement

Copy the bundled folder below into your target project's public directory:

gaming-pc-model-export/assets/desktop_pc/

It must contain:

- scene.gltf
- scene.bin
- textures/*
- license.txt

The snippet loads the model from:

/desktop_pc/scene.gltf
