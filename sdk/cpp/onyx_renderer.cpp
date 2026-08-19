#include "onyx_renderer.h"
#include <curl/curl.h>
#include <nlohmann/json.hpp>

using json = nlohmann::json;

bool ONYXRenderer::render(const ONYXRenderConfig& cfg, const std::string& endpoint) {
  json j;
  j["id"] = cfg.id;
  j["title"] = cfg.title;
  j["content"] = cfg.content;
  j["type"] = cfg.type;
  j["style"] = cfg.style;
  j["animation"] = cfg.animation;
  j["props"] = cfg.props;

  std::string payload = j.dump();

  CURL* curl = curl_easy_init();
  if (!curl) return false;
  struct curl_slist* headers = nullptr;
  headers = curl_slist_append(headers, "Content-Type: application/json");
  curl_easy_setopt(curl, CURLOPT_URL, endpoint.c_str());
  curl_easy_setopt(curl, CURLOPT_POSTFIELDS, payload.c_str());
  curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
  CURLcode res = curl_easy_perform(curl);
  curl_slist_free_all(headers);
  curl_easy_cleanup(curl);
  return res == CURLE_OK;
}
