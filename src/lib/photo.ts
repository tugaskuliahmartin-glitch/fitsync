import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { launchImageLibraryAsync } from "expo-image-picker";

const SIZE = 320; // piksel, cukup tajam untuk foto bulat kecil

/**
 * Memilih foto dari galeri, memotongnya persegi, lalu mengecilkannya.
 * Hasilnya teks pendek (sekitar 20 sampai 40 KB) yang disimpan bersama profil di Firestore,
 * sehingga tidak perlu Firebase Storage. null berarti pengguna batal memilih.
 */
export async function pickPhoto(): Promise<string | null> {
  const picked = await launchImageLibraryAsync({
    mediaTypes: "images",
    allowsEditing: true,
    aspect: [1, 1],
  });
  if (picked.canceled) return null;
  const image = await ImageManipulator.manipulate(picked.assets[0].uri)
    .resize({ width: SIZE })
    .renderAsync();
  const small = await image.saveAsync({
    base64: true,
    compress: 0.7,
    format: SaveFormat.JPEG,
  });
  if (!small.base64) throw new Error("Foto tidak terbaca");
  return `data:image/jpeg;base64,${small.base64}`;
}
