import { Clock3, Coins, ThumbsUp, UsersRound } from "lucide-react";
import useApi from "../../../hooks/useApi.js";
import providerService from "../../../services/providerService.js";

const stats = [
  {
    id: "providers",
    label: "Prestataires publiés",
    icon: UsersRound,
    tone: "bg-blue-100 text-blue-700",
  },
  {
    value: "100 FCFA",
    label: "Accès direct 24h",
    icon: Coins,
    tone: "bg-emerald-100 text-emerald-700",
  },
  {
    value: "~35 min",
    label: "Délai d’arrivée moyen",
    icon: Clock3,
    tone: "bg-slate-200 text-slate-700",
  },
  {
    value: "98.4%",
    label: "Clients satisfaits",
    icon: ThumbsUp,
    tone: "bg-blue-100 text-blue-700",
  },
];
function StatsSection() {
  const { data } = useApi("stats", providerService.getStats);
  return (
    <section className="bg-[#eff4ff] py-6" aria-label="Chiffres clés">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 md:grid-cols-4 lg:px-8">
        {stats.map(({ id, value, label, icon: Icon, tone }) => (
          <article
            key={label}
            className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm"
          >
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}
            >
              <Icon size={22} />
            </span>
            <span>
              <strong className="block text-xl leading-tight md:text-2xl">
                {id === "providers" ? (data?.publishedProviders ?? "—") : value}
              </strong>
              <small className="text-slate-500">{label}</small>
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
export default StatsSection;
