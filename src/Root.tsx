import { Composition, Folder } from "remotion";
import { Testimonial, editDuration } from "./gtec/Testimonial";
import { buildLong, buildShort } from "./gtec/edits";
import { FPS, W, H } from "./gtec/theme";

const longEdit = buildLong();
const shortEdit = buildShort();

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="GTEC-Perumbavoor">
      <Composition
        id="Anna-SAP-Long"
        component={() => <Testimonial edit={longEdit} />}
        durationInFrames={editDuration(longEdit)}
        fps={FPS}
        width={W}
        height={H}
      />
      <Composition
        id="Anna-SAP-Short"
        component={() => <Testimonial edit={shortEdit} />}
        durationInFrames={editDuration(shortEdit)}
        fps={FPS}
        width={W}
        height={H}
      />
    </Folder>
  );
};
