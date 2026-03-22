import "leaflet/dist/leaflet.css";
import L from "leaflet";

type IconDefaultWithUrl = typeof L.Icon.Default.prototype & {
  _getIconUrl?: string;
};

const iconPrototype = L.Icon.Default.prototype as IconDefaultWithUrl;

if (iconPrototype._getIconUrl) {
  delete iconPrototype._getIconUrl;
}

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

