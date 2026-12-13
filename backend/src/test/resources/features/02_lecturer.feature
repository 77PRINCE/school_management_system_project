Feature: Lecturer teaching access
  Scenario: Lecturer views their assigned courses
    Given the "LECTURER" actor is logged in
    When the actor requests GET "/api/lecturer/me/courses"
    Then the API response status is 200
    And the response JSON is a non-empty list

  Scenario: Lecturer views the roster for an assigned course
    Given the "LECTURER" actor is logged in
    When the actor requests GET "/api/lecturer/courses/cs-301/roster"
    Then the API response status is 200
    And the response JSON is a non-empty list

  Scenario: Lecturer cannot open administrator controls
    Given the "LECTURER" actor is logged in
    When the actor requests GET "/api/admin/dashboard"
    Then the API response status is 403
