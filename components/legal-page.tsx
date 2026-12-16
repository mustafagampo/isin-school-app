import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BackButton, SchoolHeader, SectionCard } from "@/components/school-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useSchoolColors } from "@/lib/school-theme";

export type LegalSection = { title: string; paragraphs?: string[]; bullets?: string[] };

export function LegalPage({ title, subtitle, intro, sections, updated }: { title: string; subtitle: string; intro: string; sections: LegalSection[]; updated: string }) {
  const colors = useSchoolColors();
  return (
    <ScreenContainer className="px-4">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SchoolHeader title={title} subtitle={subtitle} action={<BackButton />} />
        <Text style={[styles.updated, { color: colors.muted }]}>{updated}</Text>
        <Text style={[styles.intro, { color: colors.ink }]}>{intro}</Text>
        {sections.map((section, index) => (
          <SectionCard key={section.title} style={styles.card}>
            <View style={styles.head}>
              <View style={[styles.number, { backgroundColor: colors.paleBlue }]}><Text style={[styles.numberText, { color: colors.gold }]}>{index + 1}</Text></View>
              <Text style={[styles.title, { color: colors.ink }]}>{section.title}</Text>
            </View>
            {section.paragraphs?.map((text) => <Text key={text} style={[styles.body, { color: colors.muted }]}>{text}</Text>)}
            {section.bullets?.map((text) => (
              <View key={text} style={styles.bulletRow}><View style={[styles.bullet, { backgroundColor: colors.gold }]} /><Text style={[styles.body, styles.bulletText, { color: colors.muted }]}>{text}</Text></View>
            ))}
          </SectionCard>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 46, paddingTop: 14 },
  updated: { fontSize: 11, fontWeight: "700", textAlign: "left" },
  intro: { fontSize: 14, lineHeight: 24, textAlign: "left" },
  card: { gap: 9 },
  head: { alignItems: "center", flexDirection: "row", gap: 10 },
  number: { alignItems: "center", borderRadius: 13, height: 28, justifyContent: "center", width: 28 },
  numberText: { fontSize: 13, fontWeight: "900" },
  title: { flex: 1, fontSize: 16, fontWeight: "900", textAlign: "left" },
  body: { fontSize: 13, lineHeight: 22, textAlign: "left" },
  bulletRow: { alignItems: "flex-start", flexDirection: "row", gap: 9 },
  bullet: { borderRadius: 3, height: 6, marginTop: 8, width: 6 },
  bulletText: { flex: 1 },
});
