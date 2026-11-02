import featuresData from "@/public/features.json";
import Home from "./Home";
import { sortFeaturesByDate, type FeaturesData } from "./lib/features";

export default function Page() {
  const features = sortFeaturesByDate(
    (featuresData as unknown as FeaturesData).features
  );
  return <Home features={features} />;
}
