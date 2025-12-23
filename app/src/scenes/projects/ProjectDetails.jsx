import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import toast from "react-hot-toast"

import expenseService from "@/services/expense"
import projectService from "@/services/project"

export default function ProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [expenses, setExpenses] = useState([])
  const [label, setLabel] = useState("")
  const [amount, setAmount] = useState("")

  async function load() {
    setLoading(true)
    try {
      const res = await expenseService.list(id)
      if (!res.ok) throw res
      setExpenses(res.data || [])
    } catch (e) {
      toast.error(e?.error || e?.code || "Impossible de charger les dépenses")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  async function onAdd(e) {
    e.preventDefault()
    try {
      const res = await expenseService.create({ projectId: id, label, amount: Number(amount) })
      if (!res.ok) throw res
      toast.success("Dépense ajoutée")
      setLabel("")
      setAmount("")
      load()
    } catch (e2) {
      toast.error(e2?.error || e2?.code || "Erreur ajout dépense")
    }
  }

  async function onDeleteExpense(expenseId) {
    if (!confirm("Supprimer cette dépense ?")) return
    try {
      const res = await expenseService.remove(expenseId)
      if (!res.ok) throw res
      toast.success("Dépense supprimée")
      load()
    } catch (e) {
      toast.error(e?.error || e?.code || "Erreur suppression dépense")
    }
  }

  async function onDeleteProject() {
    if (!confirm("Supprimer le projet ? (et toutes ses dépenses)")) return
    try {
      const res = await projectService.remove(id)
      if (!res.ok) throw res
      toast.success("Projet supprimé")
      navigate("/projects")
    } catch (e) {
      toast.error(e?.error || e?.code || "Erreur suppression projet")
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <Link to="/projects" className="text-sm text-gray-600 hover:underline">
          ← Retour
        </Link>
        <button onClick={onDeleteProject} className="text-sm px-3 py-1 rounded-lg border hover:bg-gray-50">
          Supprimer le projet
        </button>
      </div>

      <h1 className="text-2xl font-bold mb-4">Dépenses</h1>

      <form onSubmit={onAdd} className="bg-white border rounded-xl p-4 flex flex-col md:flex-row gap-3 mb-6">
        <input
          className="border rounded-lg px-3 py-2 flex-1"
          placeholder="Label (ex: hôtel, train...)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <input
          className="border rounded-lg px-3 py-2 w-full md:w-44"
          placeholder="Montant"
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button className="bg-black text-white rounded-lg px-4 py-2">Ajouter</button>
      </form>

      {loading ? <div className="text-gray-600">Chargement...</div> : null}

      <div className="grid gap-3">
        {!loading && expenses.length === 0 ? <div className="text-gray-600">Aucune dépense.</div> : null}

        {expenses.map((e) => (
          <div key={e._id} className="bg-white border rounded-xl p-4 flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold">{e.label}</div>
              <div className="text-xs text-gray-500 mt-1">Catégorie: {e.category || "other"}</div>

              <div className="text-xs text-gray-500 mt-1">{new Date(e.createdAt).toLocaleString()}</div>
            </div>

            <div className="flex items-center gap-3">
              <div className="font-semibold">{Number(e.amount).toFixed(2)}</div>
              <button onClick={() => onDeleteExpense(e._id)} className="text-sm px-3 py-1 rounded-lg border hover:bg-gray-50">
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
