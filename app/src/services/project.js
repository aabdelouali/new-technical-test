import api from "@/services/api"

const projectService = {
  list() {
    return api.get("/project")
  },
  create({ name, budget }) {
    return api.post("/project", { name, budget })
  },
  remove(projectId) {
    return api.delete(`/project/${projectId}`)
  }
}

export default projectService
