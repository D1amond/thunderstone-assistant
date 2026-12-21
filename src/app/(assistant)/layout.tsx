import Container from "@mui/material/Container";
import catalog from "../../../public/cards.json";
import AppHeader from "./app-header";
import PreferencesProvider from "./preferences";
import { buildPool } from "./randomizer/setup";

const releases = Object.fromEntries(catalog.map(({ abbr, set }) => [abbr, set]));
const pool = buildPool(catalog);

export default function AssistantLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <AppHeader />
            <Container component="main" maxWidth="xl" sx={{ flex: 1, py: { xs: 2, md: 4 } }}>
                <PreferencesProvider pool={pool} releases={releases}>{children}</PreferencesProvider>
            </Container>
        </>
    );
}
