export type Photo = {
  src: string;
  width: number;
  height: number;
  // Object key di R2. Kosong kalau belum di-upload.
  path?: string;
  // Hasil resize yang menunggu di-upload saat Save.
  blob?: Blob;
};

export type Album = {
  id: string;
  slug: string;
  title: string;
  date: string;
  location: string;
  photos: Photo[];
};
