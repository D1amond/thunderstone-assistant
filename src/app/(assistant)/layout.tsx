import Container from "@mui/material/Container";
import AppHeader from "./app-header";

export default function AssistantLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <AppHeader />
            <Container component="main" maxWidth="xl" sx={{ flex: 1, py: { xs: 2, md: 4 } }}>
                {children}
            </Container>
        </>
    );
}
