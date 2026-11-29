package uz.imzokit.example;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class Application {

  static {
    // java.net.http refuses to send Host unless allowed, and e-imzo-server needs it.
    // Must run before the first HttpClient is created; also set as a JVM flag in pom.xml.
    System.setProperty("jdk.httpclient.allowRestrictedHeaders", "host");
  }

  public static void main(String[] args) {
    SpringApplication.run(Application.class, args);
  }

  @Bean
  EimzoServer eimzoServer(@Value("${imzo.server-url}") String serverUrl, @Value("${imzo.host}") String host) {
    return new EimzoServer(serverUrl, host);
  }
}
