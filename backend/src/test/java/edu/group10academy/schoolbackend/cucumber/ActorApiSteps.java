package edu.group10academy.schoolbackend.cucumber;

import com.jayway.jsonpath.JsonPath;
import edu.group10academy.schoolbackend.service.DemoSeedService;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

public class ActorApiSteps {
    @Autowired private MockMvc mvc;
    @Autowired private DemoSeedService seedService;

    private MockHttpSession session;
    private MvcResult response;

    @Before
    public void resetDemoData() {
        seedService.reset();
        session = null;
        response = null;
    }

    @Given("the {string} actor is logged in")
    public void actorIsLoggedIn(String role) throws Exception {
        String normalizedRole = role.toUpperCase();
        String email = switch (normalizedRole) {
            case "STUDENT" -> "steve@group10academy.edu";
            case "LECTURER" -> "j.vance@group10academy.edu";
            case "ADMIN" -> "e.rostova@group10academy.edu";
            default -> throw new IllegalArgumentException("Unknown demo actor: " + role);
        };

        response = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password123\",\"expectedRole\":\""
                                + normalizedRole + "\"}"))
                .andReturn();
        assertEquals(200, response.getResponse().getStatus(), "Demo actor login should succeed");
        session = (MockHttpSession) response.getRequest().getSession(false);
        assertNotNull(session, "Successful login should create a session");
    }

    @When("the actor requests {word} {string}")
    public void actorRequests(String method, String path) throws Exception {
        MockHttpServletRequestBuilder request = org.springframework.test.web.servlet.request
                .MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path);
        if (session != null) request.session(session);
        response = mvc.perform(request).andReturn();
    }

    @When("the actor sends JSON to {word} {string}:")
    public void actorSendsJson(String method, String path, String body) throws Exception {
        MockHttpServletRequestBuilder request = org.springframework.test.web.servlet.request
                .MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body);
        if (session != null) request.session(session);
        response = mvc.perform(request).andReturn();
    }

    @Then("the API response status is {int}")
    public void responseStatusIs(int status) {
        assertNotNull(response, "Make an API request first");
        assertEquals(status, response.getResponse().getStatus());
    }

    @Then("the response JSON at {string} is {string}")
    public void responseJsonIs(String path, String expected) throws Exception {
        assertNotNull(response, "Make an API request first");
        String body = response.getResponse().getContentAsString();
        Object actual = JsonPath.read(body, path);
        assertEquals(expected, String.valueOf(actual));
    }

    @Then("the response JSON is a non-empty list")
    public void responseIsNonEmptyList() throws Exception {
        assertNotNull(response, "Make an API request first");
        Object value = JsonPath.read(response.getResponse().getContentAsString(), "$[0]");
        assertNotNull(value);
        assertTrue(response.getResponse().getContentAsString().startsWith("["));
    }
}
