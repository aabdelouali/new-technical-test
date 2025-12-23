import api from "@/services/api"

const expenseService = {
  list(projectId) {
    return api.get(`/expense?projectId=${encodeURIComponent(projectId)}`)
  },
  create({ projectId, label, amount }) {
    return api.post("/expense", { projectId, label, amount })
  },
  remove(expenseId) {
    return api.delete(`/expense/${expenseId}`)
  }
}

export default expenseService
