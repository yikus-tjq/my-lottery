import * as THREE from 'three'

declare module 'three-css3d' {
  export class CSS3DObject extends THREE.Object3D {
    constructor(element: HTMLElement)
    element: HTMLElement
  }

  export class CSS3DRenderer extends THREE.WebGLRenderer {
    constructor()
    setSize(width: number, height: number)
    domElement: HTMLElement
  }
}
