export function getTeamDisplayName(name: string,index: number,t: (key:string)=>string) { return name || t("team") + " " + (index+1); }
