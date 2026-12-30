import { selectProjectGroupingSettings } from "@t3tools/client-runtime/state/project-grouping";

import { resolveHiddenProjectRefs } from "../sidebarProjectGrouping";
import { readProjects, useProjects } from "../state/entities";
import type { Project } from "../types";
import { useUiStateStore } from "../uiStateStore";
import { getClientSettings, useClientSettings } from "./useSettings";

/** `environmentId:projectId` of the projects hidden on this device. */
export function useHiddenProjectRefs(): ReadonlySet<string> {
  const projects = useProjects();
  const settings = useClientSettings(selectProjectGroupingSettings);
  const hiddenProjectKeys = useUiStateStore((store) => store.hiddenProjectKeys);
  return resolveHiddenProjectRefs({ projects, settings, hiddenProjectKeys });
}

export function readHiddenProjectRefs(): ReadonlySet<string> {
  return resolveHiddenProjectRefs({
    projects: readProjects(),
    settings: selectProjectGroupingSettings(getClientSettings()),
    hiddenProjectKeys: useUiStateStore.getState().hiddenProjectKeys,
  });
}

/** Projects a new thread may land in without the user picking one. */
export function withoutHiddenProjects(
  projects: ReadonlyArray<Project>,
  hiddenProjectRefs: ReadonlySet<string>,
): ReadonlyArray<Project> {
  return hiddenProjectRefs.size === 0
    ? projects
    : projects.filter(
        (project) => !hiddenProjectRefs.has(`${project.environmentId}:${project.id}`),
      );
}
