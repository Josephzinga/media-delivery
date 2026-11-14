import {Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle} from "@/components/ui/drawer";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {useBucketStore} from "@/stores/bucket";
import {useIsMobile} from "@/hooks/use-mobile";

export const FileDrawer = () => {
    const {showPreview, setShowPreview, preview, setOpenStream} = useBucketStore()
    const isMobile = useIsMobile()
    return (  <Drawer
        open={showPreview}
        showSwipeHandle={isMobile}
        swipeDirection={isMobile ? "down" : "right"}
        onOpenChange={setShowPreview}
    >
        <DrawerContent className="overflow-y-auto">
            <DrawerHeader>
                <DrawerTitle>Details d'objet</DrawerTitle>
                <DrawerDescription>{preview?.name}</DrawerDescription>
            </DrawerHeader>
            <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 px-2 sm:px-4 mt-4">
                    <Button variant="outline">Télécharger</Button>
                    <Button variant="outline">Partager</Button>
                    <Button variant="outline" onClick={() => setOpenStream(true)}>Lire</Button>
                    <Button variant="outline">Inspecter</Button>
                </div>
                <div className="w-full px-4">
                    <Button className="w-full" variant="destructive">Supprimer</Button>
                </div>
            </div>
            <div>
                <p>Nom: <span>{preview?.name}</span></p>
                <p>Taille: <span>{preview?.size}</span></p>
            </div>
        </DrawerContent>
    </Drawer>)
}
