export interface ClientImageAsset {
  id: string;
  filename: string;
  path: string;
  alt: string;
  category: "machinery" | "immersive" | "certification";
}

export const CLIENT_IMAGES: readonly ClientImageAsset[] = [
  {
    id: "muller-mbj8",
    filename: "muller-mbj8.png",
    path: "/images/muller-mbj8.png",
    alt: "Müller MUGRIP MBJ-8 Swiss jacquard label weaving loom",
    category: "machinery",
  },
  {
    id: "warping-machine",
    filename: "warping-machine.png",
    path: "/images/warping-machine.png",
    alt: "Woven label warping machine",
    category: "machinery",
  },
  {
    id: "cut-fold-machine",
    filename: "cut-fold-machine.png",
    path: "/images/cut-fold-machine.png",
    alt: "Woven label cut and fold machine",
    category: "machinery",
  },
  {
    id: "laser-cut-machine",
    filename: "laser-cut-machine.png",
    path: "/images/laser-cut-machine.png",
    alt: "Woven label laser cut machine",
    category: "machinery",
  },
  {
    id: "immersive-frame-a",
    filename: "frame-a.jpg",
    path: "/images/immersive/frame-a.jpg",
    alt: "Industrial label weaving machines with coloured yarn cones in the foreground",
    category: "immersive",
  },
  {
    id: "immersive-frame-b",
    filename: "frame-b.jpg",
    path: "/images/immersive/frame-b.jpg",
    alt: "Close view of industrial jacquard looms and woven fabric",
    category: "immersive",
  },
  {
    id: "immersive-frame-c",
    filename: "frame-c.jpg",
    path: "/images/immersive/frame-c.jpg",
    alt: "Woven fabric emerging from an industrial label loom",
    category: "immersive",
  },
  {
    id: "cert-oeko-tex-standard-100",
    filename: "oeko-tex-standard-100.png",
    path: "/images/certs/oeko-tex-standard-100.png",
    alt: "OEKO-TEX® Standard 100 certification mark",
    category: "certification",
  },
  {
    id: "cert-oeko-tex-made-in-green",
    filename: "oeko-tex-made-in-green.png",
    path: "/images/certs/oeko-tex-made-in-green.png",
    alt: "OEKO-TEX® Made in Green certification mark",
    category: "certification",
  },
  {
    id: "cert-grs",
    filename: "grs.png",
    path: "/images/certs/grs.png",
    alt: "Global Recycled Standard certification mark",
    category: "certification",
  },
  {
    id: "cert-iso-9001-bureau-veritas",
    filename: "iso-9001-bureau-veritas.png",
    path: "/images/certs/iso-9001-bureau-veritas.png",
    alt: "ISO 9001 Bureau Veritas certification mark",
    category: "certification",
  },
] as const;

export const CLIENT_IMAGE_MAP = Object.fromEntries(
  CLIENT_IMAGES.map((img) => [img.id, img])
) as Record<ClientImageAsset["id"], ClientImageAsset>;
