import React from "react";
import styles from "./defaultLabel.module.css";

type DefaultLabelProps = {
  label?: string;
};

const LABEL_STYLE: React.CSSProperties = { paddingInlineStart: 3 };

const DefaultLabel: React.FC<DefaultLabelProps> = ({ label }) => (
  <div className={styles.label} style={LABEL_STYLE}>{label}</div>
);

export default DefaultLabel;
