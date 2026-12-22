/** Props for H2Title Component */
type H2itleProps = {
  title: string; //タイトル
}

/** H2Title Component */
const H2itle: React.FC<H2itleProps> = ({ title }) => {
  return <h2 className="h2Title">{title}</h2>;
};

export default H2itle;