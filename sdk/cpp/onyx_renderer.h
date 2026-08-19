#pragma once
#include <string>
#include <map>

struct ONYXRenderConfig {
  std::string id;
  std::string title;
  std::string content;
  std::string type;
  std::string style;
  std::string animation;
  std::map<std::string, std::string> props;
};

class ONYXRenderer {
public:
  static bool render(const ONYXRenderConfig& cfg, const std::string& endpoint = "http://localhost:3000/api/render");
};
