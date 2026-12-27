import { useEffect, useState } from "react";
import {
    Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar, SvgIcon,
} from "@mui/material";
import { watchInstallation, type InstallOption } from "./installation";

export default function InstallApp() {
    const [option, setOption] = useState<InstallOption>();
    const [instructions, setInstructions] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => watchInstallation(window, setOption), []);

    if (!option && !failed) return null;

    async function install() {
        if (!option) return;
        if (option === "share") {
            setInstructions(true);
            return;
        }
        // The browser allows only one prompt per event, even after dismissal.
        setOption(undefined);
        try {
            await option.prompt();
        } catch {
            setFailed(true);
        }
    }

    return (
        <>
            {option && (
                <Button variant="outlined" color="inherit" onClick={install} aria-label="Install Thunderstone"
                    sx={{ textTransform: "none", color: "warning.light", gap: 0.75, px: 1.25, minHeight: 40 }}>
                    <SvgIcon fontSize="small" sx={{ "@media (max-width: 359px)": { display: "none" } }}>
                        <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </SvgIcon>
                    Install
                </Button>
            )}
            <Dialog open={instructions} onClose={() => setInstructions(false)} aria-labelledby="install-title" maxWidth="xs">
                <DialogTitle id="install-title">Add Thunderstone to your Home Screen</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        In Safari, tap <strong>Share</strong> and choose <strong>Add to Home Screen</strong>.
                        If you see <strong>Open as Web App</strong>, turn it on. Then tap <strong>Add</strong>.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInstructions(false)}>Close</Button>
                </DialogActions>
            </Dialog>
            <Snackbar open={failed} onClose={() => setFailed(false)} autoHideDuration={5000}
                message="Couldn’t open the install prompt. Try installing from your browser menu." />
        </>
    );
}
