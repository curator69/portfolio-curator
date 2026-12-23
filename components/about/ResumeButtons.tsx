import AnimatedButton from "../home/AnimatedButton";

const file = "Rushikesh_Khilari_Resume.pdf";

const ResumeButtons = () => (
  <div className="flex gap-3">
    <AnimatedButton href={`/${file}`} newTab text="View resume" />
    <AnimatedButton href={`/${file}`} download={file} text="Download" />
  </div>
);

export default ResumeButtons;
