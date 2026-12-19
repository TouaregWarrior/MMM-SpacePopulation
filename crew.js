const url = "https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json";

async function fetchCrew(request = fetch) {
  const response = await request(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error("HTTP " + response.status);
  const { people, number } = await response.json();
  if (!Array.isArray(people) || number !== people.length ||
      people.some(p => typeof p?.name !== "string" || !p.name.trim())) {
    throw Error("Incomplete roster");
  }
  return people.map(({ name, agency, spacecraft, launched, iss, flag_code, country, station, station_name, space_station }) => ({
    station: [station, station_name, space_station]
      .map(value => typeof value === "string" ? value : value?.name)
      .find(value => typeof value === "string" && value.trim())?.trim(),
    flag: /^[a-z]{2}$/i.test(flag_code || "") ? flag_code.toLowerCase() : "",
    country: country || "", name, agency: agency || "—", spacecraft: spacecraft || "—", launched, iss
  })).sort((a,b) => Number(!!b.iss) - Number(!!a.iss) ||
    a.spacecraft.localeCompare(b.spacecraft) || a.name.localeCompare(b.name));
}
module.exports = fetchCrew;
