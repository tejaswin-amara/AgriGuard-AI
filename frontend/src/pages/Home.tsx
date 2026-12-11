import { Link } from "react-router-dom";
import { Leaf, ShieldCheck } from "lucide-react";
import { PageHeading, Surface } from "../components/ui";

export default function Home() {
  return <><PageHeading eyebrow="AgriGuard AI" title="Evidence-led field intelligence." description="Use the overview to orient around a plot, then move into soil, crop-condition, and environmental analysis when the field asks a more specific question." /><Surface><div className="empty-state"><div className="empty-state__icon"><Leaf size={20} /></div><h3>Choose a working view</h3><p>Start with a farm overview, or open one of the focused analysis workspaces.</p><div style={{ display: "flex", gap: 9, flexWrap: "wrap", justifyContent: "center" }}><Link className="button button--primary" to="/">Open overview</Link><Link className="button button--secondary" to="/responsible-ai"><ShieldCheck size={15} />Read the data notes</Link></div></div></Surface></>;
}
