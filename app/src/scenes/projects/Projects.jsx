import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import toast from "react-hot-toast"

import projectService from "@/services/project"

export default function Projects() {
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState([])
  const [name, setName] = useState("")
  const [budget, setBudget] = useState("")

  async function load() {
    setLoading(true)
    try {
      const res = await projectService.list()
      if (!res.ok) throw res
      setRows(res.data || [])
    } catch (e) {
      toast.error(e?.error || e?.code || "Impossible de charger les projets")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onCreate(e) {
    e.preventDefault()
    try {
      const res = await projectService.create({ name, budget: Number(budget) })
      if (!res.ok) throw res
      toast.success("Projet créé")
      setName("")
      setBudget("")
      load()
    } catch (e2) {
      toast.error(e2?.error || e2?.code || "Erreur création projet")
    }
  }

  async function onDelete(projectId) {
    if (!confirm("Supprimer ce projet ? (les dépenses seront supprimées aussi)")) return
    try {
      const res = await projectService.remove(projectId)
      if (!res.ok) throw res
      toast.success("Projet supprimé")
      load()
    } catch (e) {
      toast.error(e?.error || e?.code || "Erreur suppression projet")
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-sm text-gray-500">Suivi budget par projet</p>
        </div>
      </div>

      <form onSubmit={onCreate} className="bg-white border rounded-xl p-4 flex flex-col md:flex-row gap-3 mb-6">
        <input
          className="border rounded-lg px-3 py-2 flex-1"
          placeholder="Nom du projet"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="border rounded-lg px-3 py-2 w-full md:w-44"
          placeholder="Budget"
          type="number"
          min="0"
          step="0.01"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        />
        <button className="bg-black text-white rounded-lg px-4 py-2">Créer</button>
      </form>

      {loading ? <div className="text-gray-600">Chargement...</div> : null}

      <div className="grid gap-4">
        {!loading && rows.length === 0 ? <div className="text-gray-600">Aucun projet.</div> : null}

        {rows.map((row) => {
          const p = row.project
          const spent = row.spent ?? 0
          const remaining = row.remaining ?? 0
          const isOver = !!row.isOverBudget

          return (
            <div key={p._id} className="bg-white border rounded-xl p-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Link to={`/projects/${p._id}`} className="font-semibold text-lg hover:underline">
                  {p.name}
                </Link>

                <div className="mt-2 text-sm text-gray-700 space-y-1">
                  <div>
                    <span className="text-gray-500">Budget:</span> {Number(p.budget).toFixed(2)}
                  </div>
                  <div>
                    <span className="text-gray-500">Dépensé:</span> {Number(spent).toFixed(2)}
                  </div>
                  <div>
                    <span className="text-gray-500">Restant:</span> {Number(remaining).toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <span
                  className={`text-xs px-2 py-1 rounded-full border ${
                    isOver ? "border-red-300 text-red-700 bg-red-50" : "border-green-300 text-green-700 bg-green-50"
                  }`}
                >
                  {isOver ? "OVER BUDGET" : "OK"}
                </span>

                <button onClick={() => onDelete(p._id)} className="text-sm px-3 py-1 rounded-lg border hover:bg-gray-50">
                  Supprimer
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
