import requests
import json

class Renderer:
    @staticmethod
    def render(cfg: dict, endpoint: str = "http://localhost:3000/api/render"):
        """
        發送 render 請求到前端 runtime 或中介服務
        cfg 必須符合 docs/api/onyx-renderer-schema.json
        """
        headers = {"Content-Type": "application/json"}
        try:
            resp = requests.post(endpoint, data=json.dumps(cfg), headers=headers, timeout=5)
            resp.raise_for_status()
            return True
        except Exception as e:
            print("ONYX Renderer POST failed:", e)
            return False

# 範例
if __name__ == "__main__":
    cfg = {
        "id": "terra-energy-01",
        "title": "能源閉環",
        "content": "這是 ONYX TerraCore 的能源閉環模組。",
        "type": "3D",
        "style": "transparent",
        "animation": "flow",
        "dataSource": "terra_energy_metrics",
        "props": {"color": "#00FFFF", "intensity": 0.8}
    }
    print("render result:", Renderer.render(cfg))
