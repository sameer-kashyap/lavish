import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function FoodMenu() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState("10");

  const { data: foodMenu, isLoading } = useQuery({
    queryKey: ["/api/food-menu"],
  });

  const filteredMenu = (foodMenu as any)?.filter((item: any) =>
    item.day.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.breakfast.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.lunch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.dinner.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96 mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Daily Food Menu</h1>
        <p className="text-muted-foreground mt-1">Weekly meal schedule with timings</p>
      </div>

      {/* Search Bar */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-end space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Menu</Label>
              <div className="relative">
                <Input
                  id="search"
                  type="text"
                  placeholder="Search for dishes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-menu"
                />
                <i className="fas fa-search absolute left-3 top-3 text-muted-foreground"></i>
              </div>
            </div>
            <div>
              <Label htmlFor="entries">Show</Label>
              <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>
                <SelectTrigger className="w-32" data-testid="select-entries-per-page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 entries</SelectItem>
                  <SelectItem value="25">25 entries</SelectItem>
                  <SelectItem value="50">50 entries</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Menu Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-foreground">S.No.</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Day</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Breakfast (08:00-09:00 AM)</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Lunch (12:00-02:00 PM)</th>
                  <th className="px-4 py-3 text-left font-medium text-foreground">Dinner (08:00-09:00 PM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border" data-testid="table-food-menu">
                {filteredMenu.length > 0 ? (
                  filteredMenu.slice(0, parseInt(entriesPerPage)).map((item: any, index: number) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 font-medium">{item.day}</td>
                      <td className="px-4 py-3">{item.breakfast}</td>
                      <td className="px-4 py-3">{item.lunch}</td>
                      <td className="px-4 py-3">{item.dinner}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      {searchTerm ? "No menu items found matching your search" : "No menu available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {filteredMenu.length > 0 && (
            <div className="px-4 py-3 bg-muted border-t border-border flex justify-between items-center text-sm text-muted-foreground">
              <span data-testid="text-entries-info">
                Showing 1 to {Math.min(parseInt(entriesPerPage), filteredMenu.length)} of {filteredMenu.length} entries
              </span>
              <div className="flex space-x-1">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Button variant="default" size="sm">1</Button>
                <Button variant="outline" size="sm" disabled>Next</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
