import { useSchoolAlbumDetail } from "@/lib/school-queries";
import { Alert, FlatList, Image, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@/components/app-icon";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { File, Paths } from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { BackButton, EmptyState, SchoolHeader, schoolColors } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useSchoolColors, useSchoolStyles } from "@/lib/school-theme";

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const albumId = Array.isArray(id) ? id[0] : id; const album = useSchoolAlbumDetail(albumId ?? ""); const views = trpc.school.albumViews.useQuery({ albumId: albumId ?? "" }, { enabled: Boolean(albumId), staleTime: 15_000 }); const { mutate: recordAlbumView } = trpc.school.recordAlbumView.useMutation({ onSuccess: () => void views.refetch() }); const recordedAlbumId = useRef<string | null>(null); const [selectedImage, setSelectedImage] = useState<string | null>(null); const [isSaving, setIsSaving] = useState(false); const styles = useSchoolStyles(baseStyles); const colors = useSchoolColors();
  useEffect(() => { if (albumId && recordedAlbumId.current !== albumId) { recordedAlbumId.current = albumId; recordAlbumView({ albumId }); } }, [albumId, recordAlbumView]);
  const saveSelectedImage = async () => {
    if (!selectedImage || isSaving) return;
    if (Platform.OS === "web") { Alert.alert("التنزيل متاح على الهاتف", "احفظ الصور من تطبيق أندرويد أو iPhone بعد تثبيت الإصدار الأصلي."); return; }
    try {
      setIsSaving(true);
      const permission = await MediaLibrary.requestPermissionsAsync(true);
      if (!permission.granted) { Alert.alert("إذن الحفظ مطلوب", "اسمح للتطبيق بإضافة الصورة إلى معرض الهاتف ثم أعد المحاولة."); return; }
      const extension = selectedImage.match(/\.([a-zA-Z0-9]{2,5})(?:\?|$)/)?.[1]?.toLowerCase();
      const filename = `isin-school-${Date.now()}.${["jpg", "jpeg", "png", "webp"].includes(extension ?? "") ? extension : "jpg"}`;
      const destination = new File(Paths.cache, filename);
      const downloaded = await File.downloadFileAsync(selectedImage, destination, { idempotent: true });
      await MediaLibrary.saveToLibraryAsync(downloaded.uri);
      Alert.alert("تم حفظ الصورة", "أُضيفت الصورة إلى معرض الهاتف بنجاح.");
    } catch {
      Alert.alert("تعذر حفظ الصورة", "تحقق من اتصال الإنترنت ومساحة التخزين ثم أعد المحاولة.");
    } finally { setIsSaving(false); }
  };
  return <ScreenContainer className="px-4"><SchoolHeader title={album.data?.title || "ألبوم الصور"} subtitle={album.data?.category || "لحظات من مدرسة إيسن"} action={<BackButton />} /><View style={styles.viewsBadge}><MaterialIcons name="visibility" size={18} color={schoolColors.gold} /><Text style={styles.viewsText}>{views.isLoading ? "جاري تحديث المشاهدات" : `${views.data ?? 0} مشاهدة`}</Text></View>{album.isLoading ? <EmptyState loading title="جاري تحميل الصور" text="يتم تجهيز صور الألبوم." /> : album.data?.images.length ? <FlatList data={album.data.images} numColumns={2} contentContainerStyle={styles.list} columnWrapperStyle={styles.columns} keyExtractor={(item) => item} renderItem={({ item, index }) => <Pressable accessibilityRole="button" accessibilityLabel={`فتح الصورة ${index + 1}`} style={({ pressed }) => [styles.item, pressed && styles.pressed]} onPress={() => setSelectedImage(item)}><Image source={{ uri: item }} style={styles.image} /><View style={styles.count}><Text style={styles.countText}>{index + 1}</Text></View></Pressable>} /> : <EmptyState title="لا تتوفر صور للعرض" text="قد يكون الألبوم فارغًا أو أن الاتصال غير متاح." />}<Modal visible={Boolean(selectedImage)} animationType="fade" transparent onRequestClose={() => setSelectedImage(null)}><View style={styles.modal}><Pressable accessibilityRole="button" accessibilityLabel="إغلاق عارض الصورة" style={styles.close} onPress={() => setSelectedImage(null)}><MaterialIcons name="close" color={colors.ink} size={23} /></Pressable>{selectedImage ? <Image source={{ uri: selectedImage }} resizeMode="contain" style={styles.fullImage} /> : null}<Pressable accessibilityRole="button" accessibilityLabel="تنزيل الصورة" disabled={isSaving} style={({ pressed }) => [styles.download, (pressed || isSaving) && styles.downloadPressed]} onPress={saveSelectedImage}><MaterialIcons name={isSaving ? "hourglass-top" : "download"} color={colors.onGold} size={21} /><Text style={styles.downloadText}>{isSaving ? "جاري الحفظ..." : "تنزيل الصورة"}</Text></Pressable></View></Modal></ScreenContainer>;
}
  const baseStyles = StyleSheet.create({ list: { gap: 12, paddingBottom: 122 }, columns: { gap: 12 }, viewsBadge: { alignItems: "center", alignSelf: "flex-end", backgroundColor: schoolColors.surface, borderColor: schoolColors.border, borderRadius: 12, flexDirection: "row-reverse", gap: 6, marginBottom: 12, paddingHorizontal: 11, paddingVertical: 7 }, viewsText: { color: schoolColors.gold, fontSize: 11, fontWeight: "900" }, item: { flex: 1, marginBottom: 12, overflow: "hidden", position: "relative" }, image: { borderRadius: 20, height: 168, width: "100%" }, count: { alignItems: "center", backgroundColor: "rgba(11,31,58,0.74)", borderRadius: 10, bottom: 8, height: 24, justifyContent: "center", position: "absolute", right: 8, width: 24 }, countText: { color: schoolColors.white, fontSize: 10, fontWeight: "900" }, pressed: { opacity: 0.76, transform: [{ scale: 0.985 }] }, modal: { alignItems: "center", backgroundColor: "rgba(6,19,37,0.97)", flex: 1, justifyContent: "center", padding: 16 }, fullImage: { height: "78%", width: "100%" }, close: { alignItems: "center", backgroundColor: schoolColors.surface, borderRadius: 17, height: 44, justifyContent: "center", position: "absolute", right: 18, top: 58, width: 44, zIndex: 1 }, download: { alignItems: "center", backgroundColor: schoolColors.gold, borderRadius: 16, flexDirection: "row", gap: 8, justifyContent: "center", marginTop: 12, minHeight: 52, paddingHorizontal: 22 }, downloadText: { color: schoolColors.onGold, fontSize: 15, fontWeight: "900" }, downloadPressed: { opacity: 0.75, transform: [{ scale: 0.985 }] } });
