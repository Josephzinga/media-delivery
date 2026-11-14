import {Dialog, DialogContent} from "@/components/ui/dialog";
import * as React from "react";
import {useEffect, useState} from "react";
import {StreamSession} from "@/types";
import {api} from "@/lib/api";
import {serialiseStream} from "@/utils/serializers";
import VideoPlayer from "@/components/player/VideoPlayer";
import {useBucketStore} from "@/stores/bucket";


export const PlayerDialog = ({open, setOpen}: {open: boolean; setOpen: (open: boolean) => void}) => {
    const {preview} = useBucketStore()
    const mediaId = preview?.media?.id

    if (!mediaId) {
        return <div>Cette vieo</div>
    }
    const [stream, setStream] = useState<StreamSession>()
    useEffect(() => {
        const fetchStream = async (mediaId: string) => {
            const res = await api.get<StreamSession>(`/api/media/${mediaId}/stream`)
            return serialiseStream(res.data)
        }
        fetchStream(mediaId).then((data) => {
            setStream(data)
        })
    }, []);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                {stream && <VideoPlayer src={`http://localhost/${stream?.streamUrl}`}/>}
            </DialogContent>
        </Dialog>
    )
}
