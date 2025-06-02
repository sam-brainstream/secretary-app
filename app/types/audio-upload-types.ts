import { z } from "zod";

export const AudioUploadMode = z.enum(["AUDIO", "SCRIBE"]);

export type UploadAudioResponse = {
  success: boolean;
  message: string;
  data: string;
};
