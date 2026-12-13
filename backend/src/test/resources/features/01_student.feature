Feature: Student API access
  Scenario: Student views their own profile
    Given the "STUDENT" actor is logged in
    When the actor requests GET "/api/student/me/profile"
    Then the API response status is 200
    And the response JSON at "$.role" is "STUDENT"

  Scenario: Student cannot open administrator controls
    Given the "STUDENT" actor is logged in
    When the actor requests GET "/api/admin/dashboard"
    Then the API response status is 403

  Scenario: Student views registered courses
    Given the "STUDENT" actor is logged in
    When the actor requests GET "/api/student/me/courses"
    Then the API response status is 200
    And the response JSON is a non-empty list
