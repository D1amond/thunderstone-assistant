import { type ReactNode, useId } from "react";
import {
    Box, FormControl, FormLabel, MenuItem, Paper, Select, Stack, SvgIcon, Typography,
} from "@mui/material";
import { cardFont } from "../fonts";

export function BoardIcon({ board }: { board: string }) {
    return (
        <SvgIcon sx={{ fontSize: 22 }} viewBox="0 0 24 24">
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
                {board === "Wilderness" ? (
                    <>
                        <path d="M1 20 10 4l9 16H1Zm13-9 3-4 6 13h-4M6 11l3 1 2-2 3 2" />
                        <circle cx="19" cy="3.5" r="1.4" />
                    </>
                ) : (
                    <path d="M2 21h20M3 21v-9a9 9 0 1 1 18 0v9M7 21v-9a5 5 0 0 1 10 0v9M3 12h4m10 0h4M3 16.5h4m10 0h4M12 3v4M5.6 5.6l2.9 2.9m10-2.9-3 2.9M10.5 11v10m3-10v10" />
                )}
            </g>
        </SvgIcon>
    );
}

export function SetupPanel({ title, icon, action, children }: {
    title: string;
    icon: ReactNode;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Paper component="section" variant="outlined" sx={{
            minWidth: 0, px: { xs: 2, lg: 3 }, py: { xs: 2, lg: 2.5 }, borderRadius: 2.5,
            boxShadow: "0 3px 6px #4d2f1410", display: "flex", flexDirection: "column",
        }}>
            <Stack direction="row" sx={{
                alignItems: "center", gap: { xs: 0.75, sm: 1.25 }, borderBottom: "1px solid", borderColor: "#dfcdb5",
                pb: 1.5, mb: 2.25, minHeight: 48,
            }}>
                <SvgIcon color="primary" sx={{ fontSize: 24 }}>{icon}</SvgIcon>
                <Typography component="h2" sx={{
                    flex: 1, fontFamily: cardFont.style.fontFamily, fontSize: { xs: 22, sm: 26 }, fontWeight: 600, lineHeight: 1.2,
                }}>
                    {title}
                </Typography>
                {action}
            </Stack>
            {children}
        </Paper>
    );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
    return (
        <Box sx={{ minWidth: 0 }}>
            <FormLabel component="div" sx={{ fontSize: 14, fontWeight: 600, mb: 0.75, color: "text.primary" }}>
                {label}
            </FormLabel>
            {children}
            {hint && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{hint}</Typography>}
        </Box>
    );
}

export function Choice<T extends string>({ label, value, values, onChange, describe, disabled, hideLabel, hint }: {
    label: string;
    value: T;
    values: readonly T[];
    onChange: (value: T) => void;
    describe?: (value: T) => string;
    disabled?: (value: T) => boolean;
    hideLabel?: boolean;
    hint?: string;
}) {
    const id = useId();
    const select = (
        <FormControl fullWidth size="small">
            <Select
                id={id} displayEmpty value={value} inputProps={{ "aria-label": label }}
                onChange={event => onChange(event.target.value as T)}
                sx={{ bgcolor: "#fffdf9", borderRadius: 1.5, "& fieldset": { borderColor: "#cdbca7" } }}
            >
                {values.map(option => (
                    <MenuItem key={option} value={option} disabled={disabled?.(option)} sx={{ whiteSpace: "normal" }}>
                        {describe ? describe(option) : option}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
    return hideLabel ? select : <Field label={label} hint={hint}>{select}</Field>;
}
