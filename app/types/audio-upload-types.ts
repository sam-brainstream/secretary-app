import { z } from "zod";

export const AudioUploadMode = z.enum(["AUDIO", "SCRIBE"]);
