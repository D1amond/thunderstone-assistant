import { Box, Stack, Typography } from "@mui/material";
import { cardFont } from "./fonts";

export default function PageHeader({title}: {title: React.ReactNode}) {
    return (
        <Stack direction="row" sx={{ alignItems: "center", mb: 2.5, gap: 2.5 }}>
            <Typography component="h1" sx={{
                fontFamily: cardFont.style.fontFamily, fontWeight: 600, fontSize: { xs: 36, md: 44 }, lineHeight: 1.2,
            }}>
                {title}
            </Typography>
            {/* Decorative bar */}
            <Box aria-hidden sx={{
                flex: 1, height: "1px", bgcolor: "divider",
                "&::before, &::after": {
                    content: '""', display: "block", width: 7, height: 7, bgcolor: "warning.main",
                    transform: "translateY(-3px) rotate(45deg)", float: "left",
                },
                "&::after": { float: "right" },
            }} />
        </Stack>
    );
}
