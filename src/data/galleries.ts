import type { PhotoGallery } from '@/types'

export const galleries: PhotoGallery[] = [
  {
    slug: 'angola-celebra-cultura-e-identidade',
    title: 'Angola celebra a sua cultura e identidade',
    description:
      'Galeria de demonstração com imagens ilustrativas de vida cultural e urbana.',
    publishedAt: '2026-10-13T09:00:00+01:00',
    cover:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=80',
    photos: [
      {
        id: 'cultura-1',
        src: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=80',
        alt: 'Mercado colorido com produtos locais',
        caption: 'Imagem ilustrativa — demonstração',
      },
      {
        id: 'cultura-2',
        src: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1200&q=80',
        alt: 'Arquitectura urbana contemporânea',
        caption: 'Imagem ilustrativa — demonstração',
      },
      {
        id: 'cultura-3',
        src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
        alt: 'Paisagem natural ao entardecer',
        caption: 'Imagem ilustrativa — demonstração',
      },
      {
        id: 'cultura-4',
        src: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
        alt: 'Público num evento cultural',
        caption: 'Imagem ilustrativa — demonstração',
      },
      {
        id: 'cultura-5',
        src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
        alt: 'Horizonte natural com luz suave',
        caption: 'Imagem ilustrativa — demonstração',
      },
      {
        id: 'cultura-6',
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        alt: 'Costa com areia e oceano',
        caption: 'Imagem ilustrativa — demonstração',
      },
    ],
  },
  {
    slug: 'luanda-em-foco',
    title: 'Luanda em foco',
    description:
      'Percurso visual de demonstração pela capital, com imagens de arquivo ilustrativas.',
    publishedAt: '2026-10-08T12:00:00+01:00',
    cover:
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80',
    photos: [
      {
        id: 'luanda-1',
        src: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80',
        alt: 'Vista urbana ao entardecer',
      },
      {
        id: 'luanda-2',
        src: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
        alt: 'Skyline de cidade moderna',
      },
      {
        id: 'luanda-3',
        src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=80',
        alt: 'Avenida urbana iluminada',
      },
      {
        id: 'luanda-4',
        src: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1200&q=80',
        alt: 'Cidade à noite com luzes',
      },
    ],
  },
]
