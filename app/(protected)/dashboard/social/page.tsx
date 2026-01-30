"use client"
import { LineChart, Line, XAxis, ResponsiveContainer, CartesianGrid } from "recharts"
import { Share2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { name: "Jan", value: 2400 },
  { name: "Feb", value: 2800 },
  { name: "Mar", value: 2200 },
  { name: "Apr", value: 3000 },
  { name: "May", value: 2600 },
  { name: "Jun", value: 3400 },
]

const metrics = [
  { label: "Highest View Per Post", value: "1092", change: "+185%" },
  { label: "Highest Share Per Post", value: "25", change: "+185%" },
  { label: "Highest View Per Post", value: "700", change: "+185%" },
  { label: "Highest View Per Post", value: "999", change: "+185%" },
]

const recentPosts = [
  {
    id: 1,
    title: "Calming nature AI generated",
    author: "John Doe",
    image: "/calming-nature-landscape.jpg",
  },
  {
    id: 2,
    title: "Calming nature AI generated",
    author: "John Doe",
    image: "/digital-code-matrix.jpg",
  },
  {
    id: 3,
    title: "Calming nature AI generated",
    author: "John Doe",
    image: "/mountain-house-landscape.jpg",
  },
  {
    id: 4,
    title: "Calming nature AI generated",
    author: "John Doe",
    image: "/mountain-landscape-red-house.jpg",
  },
]

export default function SocialDashboardPage() {
  return (
    <div className="min-h-screen bg-black p-4 md:p-8 lg:p-12 w-full">
      <div className="w-full max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl md:text-4xl font-light text-white tracking-wide">Social Accounts</h1>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700 bg-zinc-900/50">
            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span className="text-white text-sm font-medium">Connected</span>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart Card */}
          <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-lg p-6 overflow-hidden">
            <h2 className="text-white font-semibold mb-2">View Chart</h2>
            <p className="text-zinc-400 text-sm mb-6">Showing total visitors for the last 6 months</p>
            <ChartContainer
              config={{
                value: {
                  label: "Visitors",
                  color: "#0d9488",
                },
              }}
              className="h-48 w-full overflow-hidden"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis
                    dataKey="name"
                    stroke="#71717a"
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    style={{ fontSize: "12px" }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    dot={false}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>

            <div className="mt-6 space-y-2">
              <p className="text-white text-sm">Trending up by 5.2% this month</p>
              <p className="text-zinc-500 text-xs">January - June 2024</p>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {metrics.map((metric, index) => (
              <div key={index} className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
                <p className="text-zinc-400 text-sm mb-3">{metric.label}</p>
                <p className="text-4xl font-light text-white mb-2">{metric.value}</p>
                <p className="text-emerald-500 text-sm">{metric.change}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Recent Posts</h2>
          <div className="space-y-0">
            {recentPosts.map((post, index) => (
              <div
                key={post.id}
                className={`flex items-center gap-4 py-4 px-4 ${index !== recentPosts.length - 1 ? "border-b border-zinc-800" : ""
                  }`}
              >
                <img
                  src={post.image || "/placeholder.svg"}
                  alt={post.title}
                  className="w-20 h-20 rounded-md object-cover flex-shrink-0"
                />
                <div className="flex-1">
                  <h3 className="text-white font-medium">{post.title}</h3>
                  <p className="text-zinc-500 text-sm">Posted by {post.author}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  >
                    <Share2 className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
